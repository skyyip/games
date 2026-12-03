// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d84d8a7fb1ab.js');self.addEventListener('install',()=>self.skipWaiting());