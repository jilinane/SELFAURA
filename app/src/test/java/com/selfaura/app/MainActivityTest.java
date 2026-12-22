package com.selfaura.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class MainActivityTest {
    @Test
    public void activityStartsAndConfiguresOfflineWebView() {
        MainActivity activity = Robolectric.buildActivity(MainActivity.class).setup().get();
        View content = activity.findViewById(android.R.id.content);
        assertNotNull("Activity content must exist", content);
        assertTrue("Activity must host a WebView", content instanceof ViewGroup);

        ViewGroup root = (ViewGroup) content;
        WebView webView = null;
        for (int i = 0; i < root.getChildCount(); i++) {
            View child = root.getChildAt(i);
            if (child instanceof WebView) {
                webView = (WebView) child;
                break;
            }
        }

        assertNotNull("Offline WebView must be attached", webView);
        assertTrue("JavaScript must be enabled for the app UI", webView.getSettings().getJavaScriptEnabled());
        assertTrue("DOM storage must be enabled for local data", webView.getSettings().getDomStorageEnabled());
        assertEquals(
            "https://appassets.androidplatform.net/assets/site/index.html",
            webView.getUrl()
        );
    }
}
