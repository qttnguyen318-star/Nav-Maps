package vn.bandnav
import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.WindowManager
import android.webkit.*
import android.widget.Toast
import androidx.core.content.FileProvider
import androidx.webkit.WebViewAssetLoader
import java.io.File
private const val GB = "nodomain.freeyourgadget.gadgetbridge"
class Main : Activity() {
  override fun onCreate(s: Bundle?) {
    super.onCreate(s)
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    val w = WebView(this); setContentView(w)
    w.settings.javaScriptEnabled = true; w.settings.domStorageEnabled = true
    w.settings.userAgentString += " LoiRe/1.0"
    val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()
    w.webViewClient = object : WebViewClient() {
      override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest) = loader.shouldInterceptRequest(r.url)
    }
    w.webChromeClient = object : WebChromeClient() {
      override fun onGeolocationPermissionsShowPrompt(o: String, c: GeolocationPermissions.Callback) = c.invoke(o, true, false)
    }
    w.addJavascriptInterface(this, "N")
    requestPermissions(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION), 1)
    w.loadUrl("https://appassets.androidplatform.net/assets/index.html")
  }
  override fun onRequestPermissionsResult(c: Int, p: Array<String>, r: IntArray) {
    val prefs = getPreferences(MODE_PRIVATE)
    if (!prefs.getBoolean("asked", false)) { prefs.edit().putBoolean("asked", true).apply(); install() }
  }
  @JavascriptInterface fun install() = runOnUiThread {
    try {
      val f = File(cacheDir, "loire.rpk")
      assets.open("band.rpk").use { i -> f.outputStream().use { i.copyTo(it) } }
      val u = FileProvider.getUriForFile(this, "vn.bandnav.files", f)
      startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/octet-stream").setPackage(GB).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
    } catch (e: Exception) { Toast.makeText(this, "Không mở được Gadgetbridge: ${e.message}", Toast.LENGTH_LONG).show() }
  }
  @JavascriptInterface fun send(mac: String, json: String) {
    sendBroadcast(Intent("$GB.command.SEND_WATCH_APP_MESSAGE").setPackage(GB)
      .putExtra("device", mac).putExtra("appId", "vn.bandnav.band").putExtra("payload", json))
  }
}
