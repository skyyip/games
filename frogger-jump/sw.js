// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8ac1a8e346fb.js');self.addEventListener('install',()=>self.skipWaiting());