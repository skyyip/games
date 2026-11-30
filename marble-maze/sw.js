// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-44c5b72ed50b.js');self.addEventListener('install',()=>self.skipWaiting());