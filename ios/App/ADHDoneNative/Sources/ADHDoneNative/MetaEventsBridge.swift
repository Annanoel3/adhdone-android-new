import Foundation
import UIKit
import Capacitor
import FBSDKCoreKit

/// MetaEvents — Facebook (Meta) app events on iPhone, same plugin name and
/// methods as the Android MetaEventsBridge (src/lib/metaEvents.js calls both):
///
///   await MetaEvents.start()  -> { ok, reason? }   turns Meta's SDK on for this open
///   await MetaEvents.stop()   -> { ok }            turns it back off
///   await MetaEvents.log({ name, params })         one of the two allowed events
///
/// NOTHING GOES TO META UNTIL THE WEB APP SAYS SO. The SDK is never started at
/// launch (AppDelegate doesn't call it), and Info.plist turns its automatic
/// events, advertising-ID collection, screen titles and screen layouts off.
/// The web app calls start() only once META_EVENTS_LIVE is true, which waits
/// for the privacy policy to name Meta. Facebook's SDK reads Apple's tracking
/// answer (App Tracking Transparency, asked before ads, src/lib/admob.js) by
/// itself. Events carry no task, name, email or anything typed.
///
/// Needs the app's client token. The web app hands it to start({ clientToken })
/// from the Base44 secret FACEBOOK_CLIENT_TOKEN (metaConfig function; Anna
/// pastes it once), so no build has to carry it. (FacebookClientToken in
/// Info.plist, from Codemagic's FACEBOOK_CLIENT_TOKEN, also works.) Without
/// either, start() answers { ok: false, reason: "no_client_token" } and nothing
/// is sent.
///
/// Its presence also tells the sign-in pages that this build keeps Facebook's
/// sign-in page inside the app (capacitor.config.ts), so they can offer
/// "Continue with Facebook" on iPhone (SocialSignInButtons.jsx).
@objc(MetaEventsBridge)
public class MetaEventsBridge: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MetaEventsBridge"
    public let jsName = "MetaEvents"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "log", returnType: CAPPluginReturnPromise)
    ]

    private static let allowed: Set<String> = [
        "fb_mobile_complete_registration",
        "fb_mobile_tutorial_completion"
    ]
    /// Set once start() has ever run on this phone, so stop() never touches
    /// Meta's SDK on a phone where it was never turned on.
    private static let everStartedKey = "adhdone_meta_events_started_once"
    private static var started = false

    private func plistClientToken() -> String {
        let token = (Bundle.main.object(forInfoDictionaryKey: "FacebookClientToken") as? String) ?? ""
        return token.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    @objc func start(_ call: CAPPluginCall) {
        let given = (call.getString("clientToken") ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        let fromPlist = plistClientToken()
        // "$(...)" is a build setting nothing filled in.
        let plistUsable = !fromPlist.isEmpty && !fromPlist.hasPrefix("$(")
        guard plistUsable || !given.isEmpty else {
            call.resolve(["ok": false, "reason": "no_client_token"])
            return
        }
        DispatchQueue.main.async {
            if !plistUsable { Settings.shared.clientToken = given }
            Settings.shared.isAdvertiserIDCollectionEnabled = true
            Settings.shared.isAutoLogAppEventsEnabled = true
            ApplicationDelegate.shared.initializeSDK()
            // Logs the install the first time, and app opens after that.
            AppEvents.shared.activateApp()
            UserDefaults.standard.set(true, forKey: MetaEventsBridge.everStartedKey)
            MetaEventsBridge.started = true
            call.resolve(["ok": true])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        MetaEventsBridge.started = false
        guard UserDefaults.standard.bool(forKey: MetaEventsBridge.everStartedKey) else {
            call.resolve(["ok": true])
            return
        }
        DispatchQueue.main.async {
            Settings.shared.isAutoLogAppEventsEnabled = false
            Settings.shared.isAdvertiserIDCollectionEnabled = false
            call.resolve(["ok": true])
        }
    }

    @objc func log(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? ""
        guard MetaEventsBridge.started, MetaEventsBridge.allowed.contains(name) else {
            call.resolve(["ok": false])
            return
        }
        var parameters: [AppEvents.ParameterName: Any] = [:]
        for (key, value) in call.getObject("params") ?? [:] {
            let paramName = AppEvents.ParameterName(key)
            if let text = value as? String {
                parameters[paramName] = String(text.prefix(40))
            } else if let whole = value as? Int {
                parameters[paramName] = NSNumber(value: whole)
            } else if let real = value as? Double {
                parameters[paramName] = NSNumber(value: real)
            } else if let number = value as? NSNumber {
                parameters[paramName] = number
            }
        }
        DispatchQueue.main.async {
            AppEvents.shared.logEvent(AppEvents.Name(name), parameters: parameters)
            call.resolve(["ok": true])
        }
    }
}
