// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7e23ab0ea0ae.js');self.addEventListener('install',()=>self.skipWaiting());