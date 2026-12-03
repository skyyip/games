// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-15d223681e22.js');self.addEventListener('install',()=>self.skipWaiting());