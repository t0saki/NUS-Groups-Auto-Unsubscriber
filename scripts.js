(function () {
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
        innerWin.confirm = function () { return true; };
        innerWin.alert = function () { return true; };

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