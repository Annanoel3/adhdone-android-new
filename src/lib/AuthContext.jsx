import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';
import { createAxiosClient } from '@base44/sdk/dist/utils/axios-client';
import { pagesInsideApp } from '@/lib/phonePlatform';

// THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026). There the pages always
// load, signal or not, so "the server did not answer at all" has to be told
// apart from "the server says nobody is signed in". An error with no status
// is the first kind: the request never got an answer. It is marked 'offline'
// and App.jsx shows the "No connection" screen instead of the log-in screen.
// Everywhere else nothing changes.
const noAnswer = (error) => pagesInsideApp() && !error?.status;

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [appPublicSettings, setAppPublicSettings] = useState(null); // Contains only { id, public_settings }
  
  const lastUserRef = useRef(null);

  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async (isInitialLoad = true) => {
    try {
      if (isInitialLoad) {
        setIsLoadingPublicSettings(true);
      }
      setAuthError(null);
      
      // First, check app public settings (with token if available)
      // This will tell us if auth is required, user not registered, etc.
      const appClient = createAxiosClient({
        baseURL: `${appParams.serverUrl}/api/apps/public`,
        headers: {
          'X-App-Id': appParams.appId
        },
        token: appParams.token, // Include token if available
        interceptResponses: true
      });
      
      try {
        const publicSettings = await appClient.get(`/prod/public-settings/by-id/${appParams.appId}`);
        setAppPublicSettings(publicSettings);
        
        // If we got the app public settings successfully, check if user is authenticated
         if (appParams.token) {
           await checkUserAuth(isInitialLoad);
         } else {
           setIsLoadingAuth(false);
           setIsAuthenticated(false);
         }
        setIsLoadingPublicSettings(false);
      } catch (appError) {
        console.error('App state check failed:', appError);
        
        // Handle app-level errors
        if (noAnswer(appError)) {
          setAuthError({
            type: 'offline',
            message: 'No connection'
          });
        } else if (appError.status === 403 && appError.data?.extra_data?.reason) {
          const reason = appError.data.extra_data.reason;
          if (reason === 'auth_required') {
            setAuthError({
              type: 'auth_required',
              message: 'Authentication required'
            });
          } else if (reason === 'user_not_registered') {
            setAuthError({
              type: 'user_not_registered',
              message: 'User not registered for this app'
            });
          } else {
             setAuthError({
               type: reason,
               message: appError.message
             });
           }
          } else {
             setAuthError({
               type: 'unknown',
               message: appError.message || 'Failed to load app'
             });
           }
           if (isInitialLoad) {
             setIsLoadingPublicSettings(false);
             setIsLoadingAuth(false);
           }
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setAuthError({
        type: 'unknown',
        message: error.message || 'An unexpected error occurred'
      });
      if (isInitialLoad) {
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    }
  };

  const checkUserAuth = async (isInitialLoad = true) => {
    try {
      // Now check if the user is authenticated
      if (isInitialLoad) {
        setIsLoadingAuth(true);
      }
      const currentUser = await base44.auth.me();
      const userChanged = JSON.stringify(currentUser) !== JSON.stringify(lastUserRef.current);
      if (userChanged) {
        setUser(currentUser);
        lastUserRef.current = currentUser;
        setIsAuthenticated(true);
      }
      if (isInitialLoad) {
        setIsLoadingAuth(false);
      }
    } catch (error) {
      console.error('User auth check failed:', error);
      if (isInitialLoad) {
        setIsLoadingAuth(false);
      }
      setIsAuthenticated(false);
      
      // If user auth fails, it might be an expired token
      if (noAnswer(error)) {
        setAuthError({
          type: 'offline',
          message: 'No connection'
        });
      } else if (error.status === 401 || error.status === 403) {
        setAuthError({
          type: 'auth_required',
          message: 'Authentication required'
        });
      }
    }
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    
    if (shouldRedirect) {
      // Use the SDK's logout method which handles token cleanup and redirect
      base44.auth.logout(window.location.href);
    } else {
      // Just remove the token without redirect
      base44.auth.logout();
    }
  };

  const navigateToLogin = () => {
    base44.auth.redirectToLogin(`${window.location.origin}/Home`);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      logout,
      navigateToLogin,
      checkAppState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};