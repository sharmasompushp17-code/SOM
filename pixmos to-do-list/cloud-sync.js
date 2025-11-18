// Simple Cross-Device Sync System
class CloudSync {
    constructor() {
        this.baseURL = 'https://api.github.com/gists';
        this.gistId = null;
        this.userToken = null; // Will be generated from user credentials
    }

    // Generate a unique identifier from user credentials
    generateUserHash(userID, password) {
        const combined = `${userID}_${password}_todoapp`;
        let hash = 0;
        for (let i = 0; i < combined.length; i++) {
            const char = combined.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    }

    // Save data to cloud (GitHub Gist)
    async saveToCloud(userID, password, data) {
        const userHash = this.generateUserHash(userID, password);
        const fileName = `todoapp_${userHash}.json`;
        
        try {
            // First try to update existing gist
            const existingGistId = localStorage.getItem(`gistId_${userHash}`);
            
            if (existingGistId) {
                return await this.updateGist(existingGistId, fileName, data);
            } else {
                return await this.createGist(userHash, fileName, data);
            }
        } catch (error) {
            console.error('Cloud save failed:', error);
            throw error;
        }
    }

    // Create new gist
    async createGist(userHash, fileName, data) {
        const gistData = {
            description: `Todo App Data - ${userHash}`,
            public: false,
            files: {
                [fileName]: {
                    content: JSON.stringify(data, null, 2)
                }
            }
        };

        const response = await fetch(this.baseURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gistData)
        });

        if (response.ok) {
            const result = await response.json();
            localStorage.setItem(`gistId_${userHash}`, result.id);
            return result;
        } else {
            throw new Error('Failed to create gist');
        }
    }

    // Update existing gist
    async updateGist(gistId, fileName, data) {
        const gistData = {
            files: {
                [fileName]: {
                    content: JSON.stringify(data, null, 2)
                }
            }
        };

        const response = await fetch(`${this.baseURL}/${gistId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gistData)
        });

        if (response.ok) {
            return await response.json();
        } else {
            throw new Error('Failed to update gist');
        }
    }

    // Load data from cloud
    async loadFromCloud(userID, password) {
        const userHash = this.generateUserHash(userID, password);
        const gistId = localStorage.getItem(`gistId_${userHash}`);
        
        if (!gistId) {
            throw new Error('No cloud data found');
        }

        try {
            const response = await fetch(`${this.baseURL}/${gistId}`);
            
            if (response.ok) {
                const gist = await response.json();
                const fileName = `todoapp_${userHash}.json`;
                
                if (gist.files && gist.files[fileName]) {
                    const content = gist.files[fileName].content;
                    return JSON.parse(content);
                } else {
                    throw new Error('Data file not found in gist');
                }
            } else {
                throw new Error('Failed to load from cloud');
            }
        } catch (error) {
            console.error('Cloud load failed:', error);
            throw error;
        }
    }

    // Simple alternative using a free JSON storage service
    async saveToSimpleStorage(userID, password, data) {
        const userHash = this.generateUserHash(userID, password);
        
        try {
            // Use a simple POST request to a free service
            const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: `TodoApp_${userHash}`,
                    body: JSON.stringify(data),
                    userId: userHash
                })
            });

            if (response.ok) {
                const result = await response.json();
                // Store the ID for future reference
                localStorage.setItem(`simpleStorageId_${userHash}`, result.id);
                return result;
            }
        } catch (error) {
            console.error('Simple storage failed:', error);
            throw error;
        }
    }

    // Cross-browser storage using URL sharing
    generateShareableURL(userID, password, data) {
        const userHash = this.generateUserHash(userID, password);
        const compressedData = btoa(JSON.stringify(data));
        
        // Create a shareable URL that can be used across devices
        const shareURL = `${window.location.origin}${window.location.pathname}?sync=${userHash}&data=${compressedData}`;
        
        // Store locally for this user
        localStorage.setItem(`shareURL_${userHash}`, shareURL);
        
        return shareURL;
    }

    // Load from URL parameters
    loadFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const syncHash = urlParams.get('sync');
        const dataParam = urlParams.get('data');
        
        if (syncHash && dataParam) {
            try {
                const data = JSON.parse(atob(dataParam));
                return { syncHash, data };
            } catch (error) {
                console.error('Failed to parse URL data:', error);
            }
        }
        return null;
    }
}

// Export for use
window.CloudSync = CloudSync;
