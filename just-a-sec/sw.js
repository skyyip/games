// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f2986c48fe91.js');self.addEventListener('install',()=>self.skipWaiting());