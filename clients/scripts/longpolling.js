export function createLongPollingClient(url) {
    let isPolling = false;
    let abortController = null;
    let lastCounter = null;

    /// Fetch data from the server
    async function fetchData() {
        try {
            abortController = new AbortController();
            const response = await fetch(url, { signal: abortController.signal });
            
            if (!response.ok)
                throw new Error(`HTTP error! status: ${response.status}`);
            
            const data = await response.json();
            
            if (data.counter !== lastCounter) {
                lastCounter = data.counter;
                const counterElement = document.getElementById('counterDisplay');
                if (counterElement)
                    counterElement.textContent = `Counter: ${data.counter}`;
            }

            // Immediately initiate the next long-polling request if still polling
            if (isPolling)
                fetchData();
            
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Long-polling error:', error);
                if (isPolling) {
                    setTimeout(fetchData, 1000);
                }
            }
        }
    }

    // Start long-polling
    function start() {
        if (!isPolling) {
            isPolling = true;
            fetchData();
        }
    }

    // Stop long-polling
    function stop() {
        if (isPolling) {
            isPolling = false;
            if (abortController) {
                abortController.abort();
            }
            abortController = null;
        }
    }

    return {
        start,
        stop
    };
}