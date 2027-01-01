package com.samadaisolutions.skillproofai;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.graphics.Color;
import android.webkit.*;
import android.view.View;
import android.widget.*;

public class MainActivity extends Activity {
    private static final String HOME="https://skillproof-ai-taupe.vercel.app/";
    private WebView web;
    private LinearLayout layout;
    private LinearLayout offline;
    private ValueCallback<Uri[]> fileCallback;
    private boolean allowed(Uri u) {
        return "https".equalsIgnoreCase(u.getScheme()) && "skillproof-ai-taupe.vercel.app".equalsIgnoreCase(u.getHost()) && (u.getPort()==-1 || u.getPort()==443) && u.getUserInfo()==null;
    }
    private boolean route(Uri u) {
        if(allowed(u)) return false;
        String scheme=u.getScheme();
        if("https".equalsIgnoreCase(scheme) || "mailto".equalsIgnoreCase(scheme)) {
            try { startActivity(new Intent(Intent.ACTION_VIEW,u)); } catch(Exception e) { Toast.makeText(this,"No app can open this link.",Toast.LENGTH_SHORT).show(); }
        }
        return true;
    }
    private void showOffline(){
        web.setVisibility(View.GONE);
        offline.setVisibility(View.VISIBLE);
    }
    private void retry(){
        offline.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
        web.loadUrl(HOME);
    }
    @Override public void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        getWindow().setStatusBarColor(Color.rgb(36,102,211));
        getWindow().setNavigationBarColor(Color.rgb(237,244,255));
        layout=new LinearLayout(this); layout.setOrientation(LinearLayout.VERTICAL);
        // Apply system bar insets so target API 35 edge-to-edge never obscures controls.
        layout.setOnApplyWindowInsetsListener((v,insets)-> {
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom()); return insets;
        });
        setContentView(layout);
        web=new WebView(this); layout.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        offline=new LinearLayout(this); offline.setOrientation(LinearLayout.VERTICAL); offline.setGravity(android.view.Gravity.CENTER); offline.setPadding(32,32,32,32); offline.setBackgroundColor(Color.rgb(237,244,255));
        TextView title=new TextView(this); title.setText("SkillProof AI"); title.setTextSize(28); title.setTextColor(Color.rgb(23,50,79)); offline.addView(title);
        TextView note=new TextView(this); note.setText("Unable to connect. Check your internet connection and try again."); note.setPadding(0,24,0,24); note.setTextSize(17); offline.addView(note);
        Button retry=new Button(this); retry.setText("Try again"); retry.setOnClickListener(v->retry()); offline.addView(retry);
        offline.setVisibility(View.GONE); layout.addView(offline,new LinearLayout.LayoutParams(-1,0,1));
        WebSettings settings=web.getSettings(); settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); settings.setAllowContentAccess(false); settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false); settings.setSupportMultipleWindows(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return r.isForMainFrame() && route(r.getUrl());}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return route(Uri.parse(url));}
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError error){if(r.isForMainFrame()) showOffline();}
            @Override public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse response){if(r.isForMainFrame() && response.getStatusCode()>=500) showOffline();}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){request.deny();}
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(fileCallback!=null) fileCallback.onReceiveValue(null);
                fileCallback=callback;
                try {startActivityForResult(params.createIntent(),34); return true;}
                catch(Exception e){fileCallback=null;callback.onReceiveValue(null);return true;}
            }
        });
        web.setDownloadListener((url,ua,disposition,type,len)-> {
            Uri u=Uri.parse(url);
            if("https".equalsIgnoreCase(u.getScheme())) {
                try {startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){Toast.makeText(this,"Unable to open download.",Toast.LENGTH_SHORT).show();}
            } else Toast.makeText(this,"Open this tool in your browser to export files.",Toast.LENGTH_LONG).show();
        });
        web.loadUrl(HOME);
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==34 && fileCallback!=null){fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));fileCallback=null;}
    }
    @Override public void onBackPressed(){if(web.getVisibility()==View.VISIBLE && web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onDestroy(){if(fileCallback!=null) fileCallback.onReceiveValue(null);if(web!=null){layout.removeView(web);web.destroy();}super.onDestroy();}
}
