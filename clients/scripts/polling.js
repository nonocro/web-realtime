export function createPollingClient(url, interval) {
    let timerId = null;
    let isPolling = false;

    /// Fetch data from the server
    async function fetchData() {
        try {
            const response = await fetch(url);
            if (!response.ok)
                throw new Error(`HTTP error! status: ${response.status}`);

            const data = await response.json();
            const timeElement = document.getElementById('timeDisplay');

            if (timeElement)
                timeElement.textContent = `Current Time: ${data.currentTime}`;
            
        } catch (error) {
            console.error('Polling error:', error);
        }
    }

    // Start polling
    function start() {
        if (!isPolling) {
            isPolling = true;
            fetchData();
            timerId = setInterval(fetchData, interval);
        }
    }

    // Stop polling
    function stop() {
        if (isPolling) {
            isPolling = false;
            if (timerId !== null) {
                clearInterval(timerId);
            }
            timerId = null;
        }
    }

    return {
        start,
        stop
    };
}