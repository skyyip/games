// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ba70a42233c7.js');self.addEventListener('install',()=>self.skipWaiting());