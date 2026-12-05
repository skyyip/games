// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ee21053c79c9.js');self.addEventListener('install',()=>self.skipWaiting());