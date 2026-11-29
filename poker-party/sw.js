// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9699af556580.js');self.addEventListener('install',()=>self.skipWaiting());