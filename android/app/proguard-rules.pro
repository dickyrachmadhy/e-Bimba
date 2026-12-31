# Keep JS interface methods safe if minify is enabled in release
-keepattributes JavascriptInterface
-keepclassmembers class com.ebimba.app.MainActivity$* {
    @android.webkit.JavascriptInterface <methods>;
}
