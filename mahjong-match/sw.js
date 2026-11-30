// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8d860b7dda63.js');self.addEventListener('install',()=>self.skipWaiting());