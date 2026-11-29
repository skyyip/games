// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-a3c78ba4fc03.js');self.addEventListener('install',()=>self.skipWaiting());