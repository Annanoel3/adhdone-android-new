// swift-tools-version: 5.9
import PackageDescription

// ADHDone's own native pieces for iPhone, as one Swift package the app links:
//   NotifyBridge   — push notifications (OneSignal)
//   CalendarBridge — the phone's calendars (EventKit), and "Add to phone calendar" (EventKitUI's New Event sheet)
//   RecorderBridge — the Record Notes recorder (AVAudioRecorder, keeps going in the background)
//   BillingBridge  — packs of Record Notes minutes (RevenueCat / StoreKit)
//   ContactPickerBridge — Apple's contact picker (a birthday's phone number)
//   BackgroundCalendarSync — the phone's calendars read with the app closed (BGAppRefreshTask)
//   MetaEventsBridge — Facebook (Meta) app events for the Facebook ads, off until the web app turns it on
// The alarm and widget plugins (AlarmBridge, WidgetBridge) live in the app
// target itself (ios/App/App), next to the App Intents the alarms need.
// Same plugin names and methods as the Android app, so the web app does not
// care which phone it is on.
let package = Package(
    name: "ADHDoneNative",
    platforms: [.iOS(.v17)],   // the app itself is iOS 17+, and ADHDoneShared is too
    products: [
        .library(name: "ADHDoneNative", targets: ["ADHDoneNative"])
    ],
    dependencies: [
        // Any Capacitor 8: CapApp-SPM pins the exact one `npx cap sync` installed.
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", "8.0.0"..<"9.0.0"),
        .package(url: "https://github.com/OneSignal/OneSignal-XCFramework.git", from: "5.2.0"),
        .package(url: "https://github.com/RevenueCat/purchases-ios-spm.git", from: "5.0.0"),
        // Facebook's SDK, the Core part only (app events). Pinned to 18.0.3, not
        // the newest (19.0.1): 19.x ships built with Swift 6.4, whose interface
        // files the Xcode on the compile check can't read ("Expected type" in
        // FBAEMKit, runs #39-#44, Nov 29 2026). 18.0.3 is built with Swift 6.2.3.
        // Same calls (Settings, ApplicationDelegate.initializeSDK, AppEvents).
        .package(url: "https://github.com/facebook/facebook-ios-sdk.git", exact: "18.0.3"),
        // The sign-in and the shared store the extensions read too (SharedSession, SharedStore).
        .package(name: "ADHDoneShared", path: "../ADHDoneShared")
    ],
    targets: [
        .target(
            name: "ADHDoneNative",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "OneSignalFramework", package: "OneSignal-XCFramework"),
                .product(name: "RevenueCat", package: "purchases-ios-spm"),
                .product(name: "FacebookCore", package: "facebook-ios-sdk"),
                .product(name: "ADHDoneShared", package: "ADHDoneShared")
            ],
            path: "Sources/ADHDoneNative",
            // Apple's privacy manifest: the recorder reads the clock since boot
            // (to time a recording) and a recording file's size.
            resources: [.copy("PrivacyInfo.xcprivacy")]
        )
    ]
)
