# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# --- VORTARC: Capacitor köprüsü ve eklentiler (R8 yansıma ile çağrılan sınıfları silmesin) ---
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class org.apache.cordova.** { *; }
-keep class cc.fovea.** { *; }
-keep class com.getcapacitor.community.admob.** { *; }
-keep class com.android.billingclient.** { *; }
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
