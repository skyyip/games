// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2bf5f8e423c8.js');self.addEventListener('install',()=>self.skipWaiting());