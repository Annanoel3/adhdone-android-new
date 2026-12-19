// Owner-only tools: the few things only Anna's own phone account (or an
// admin) can see: the ad diagnostics card, the "What rang" debugging view and
// its link, the App Guide pulse she is trying first, the seasonal secret
// staying visible to her, her own recording minutes, and the admin note on a
// page that doesn't exist.
//
// THEY ARE LEFT OUT OF THE IPHONE APP (Anna, Dec 18 2026: "yeah I guess get
// rid of owner-only tools"). Apple turned both iPhone apps down under
// guideline 5.6, "features that appear to have been intentionally hidden
// during the review process", and an iPhone build now carries its own pages,
// so anything only her account can see would sit inside the app Apple
// reviews. The iPhone build is made with VITE_IPHONE_PAGES=1 (codemagic.yaml,
// "Build the pages"). With it OWNER_TOOLS is false when the pages are built,
// so the code behind it is not in the app at all, and that build step stops
// if her address is still anywhere in the pages. The website and Android are
// built without it and keep every tool, exactly as before.
//
// A new owner-only thing: gate it with `OWNER_TOOLS && isOwnerAccount(user)`
// (both, so the iPhone build drops what is behind it), never with her address
// written out in the page.
export const OWNER_TOOLS = import.meta.env.VITE_IPHONE_PAGES !== '1';

const OWNER_EMAIL = 's2kap2chick@gmail.com';

export const isOwnerAccount = (user) => OWNER_TOOLS && String(user?.email || '').toLowerCase() === OWNER_EMAIL;
