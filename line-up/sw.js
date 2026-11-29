// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5ca980a2aea6.js');self.addEventListener('install',()=>self.skipWaiting());