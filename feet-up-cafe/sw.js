// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5a16a3de0833.js');self.addEventListener('install',()=>self.skipWaiting());