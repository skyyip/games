// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fb8d2390e2b2.js');self.addEventListener('install',()=>self.skipWaiting());