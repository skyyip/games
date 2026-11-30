// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-33d06a76970e.js');self.addEventListener('install',()=>self.skipWaiting());