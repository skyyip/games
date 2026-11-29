// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-aea76132dcd2.js');self.addEventListener('install',()=>self.skipWaiting());