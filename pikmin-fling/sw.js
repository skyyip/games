// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-a2aca218a11a.js');self.addEventListener('install',()=>self.skipWaiting());