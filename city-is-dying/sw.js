// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e00614e88c72.js');self.addEventListener('install',()=>self.skipWaiting());