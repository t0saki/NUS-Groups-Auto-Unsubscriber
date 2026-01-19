# NUS Groups Auto Unsubscriber

A lightweight, dependency-free JavaScript snippet to automate the tedious process of unsubscribing from mailing lists on the legacy **NUS Groups** portal (`groups.nus.edu.sg`).

![JavaScript](https://img.shields.io/badge/language-JavaScript-yellow.svg)
![Legacy System](https://img.shields.io/badge/target-ASP.NET%20WebForms-blue.svg)
![Status](https://img.shields.io/badge/status-Works%20on%20My%20Machine-green.svg)

## 🧐 The Problem

The [NUS Groups](https://groups.nus.edu.sg) interface is built on legacy technology (ASP.NET WebForms with Framesets). It has two main UX pain points for alumni or senior students trying to clean up their subscriptions:

1.  **Confirmation Dialogs:** Every "Leave this group" action triggers a native browser `confirm()` dialog.
2.  **Synchronous Postbacks:** The system performs a full page reload (server-side postback) inside an `<iframe>` after every single click, resetting the DOM and stopping standard `forEach` loops.

Manually clicking "Leave", handling the alert, and waiting for the refresh for 50+ groups is... suboptimal.

## 🛠 The Solution

This script runs in the **Parent Window** context. It uses a recursive event-driven approach to handle the `iframe` lifecycles:

1.  **Injects** into the `content` iframe.
2.  **Hijacks** `window.confirm` to auto-accept dialogs.
3.  **Clicks** the first available "Leave" button.
4.  **Listens** for the iframe's `load` event (post-refresh) to trigger the next iteration.

## 🚀 Usage

No installation, Python, or Selenium required. You just need a web browser.

1.  Log in to [NUS Groups](https://groups.nus.edu.sg).
2.  Ensure you are on the page displaying your list of groups.
3.  Open Chrome/Edge/Firefox DevTools (`F12` or `Right Click -> Inspect`).
4.  Navigate to the **Console** tab.
5.  **Important:** Ensure the console context is set to `top` (default), not the iframe.
6.  Paste the code below and hit **Enter**.

### The Script

```javascript
(function() {
    // Target the specific iframe used by the legacy NUS template
    const iframe = document.getElementById('contents');
    if (!iframe) {
        console.error("❌ Error: Iframe 'contents' not found. Are you on the right page?");
        return;
    }

    console.log("✅ Attached to NUS Legacy System. Starting Auto-Purge...");

    function purgeNext() {
        // 1. Access the Iframe's internal document
        // Note: contentWindow resets after every ASP postback
        const innerWin = iframe.contentWindow;
        const innerDoc = innerWin.document;

        // 2. Monkey-patch the native confirm/alert to skip UI blocking
        innerWin.confirm = function() { return true; };
        innerWin.alert = function() { return true; };

        // 3. Find the target button
        // Looks for "Leave this group" or generic submit buttons in the form
        const btn = innerDoc.querySelector('input[value="Leave this group"]') || 
                    innerDoc.querySelector('input[type="submit"]');

        if (!btn) {
            console.log("🎉 All groups left! (No buttons found)");
            return;
        }

        console.log("🔥 Found group. Clicking leave...");
        
        // 4. Bind the recursion to the 'load' event
        // This waits for the server to process the request and reload the iframe
        iframe.addEventListener('load', () => {
            console.log("🔄 Page reloaded. Processing next...");
            // Small delay to ensure DOM readiness
            setTimeout(purgeNext, 800); 
        }, { once: true });

        // 5. Trigger the Postback
        btn.click();
    }

    // Start the loop
    purgeNext();
})();

```

## ⚠️ Disclaimer

**Please read carefully before using:**

1. **Use at Your Own Risk:** This script is provided "as is" without warranty of any kind. The author is not responsible for any intended or unintended consequences of running this code.
2. **Not Affiliated with NUS:** This project is an independent open-source utility and is not endorsed by, affiliated with, or supported by the National University of Singapore (NUS) or NUS IT.
3. **Irreversible Action:** This script automates the "Leave" action. Once you leave a group, you may not be able to rejoin easily if the group is closed or invitation-only.
4. **Bot Detection:** While unlikely on such a legacy internal system, running automated scripts *could* theoretically trigger rate-limiting or security flags. Use reasonably.

## 📄 License

MIT License. Feel free to fork, modify, and use.
