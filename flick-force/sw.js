// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-19f5731e66ce.js');self.addEventListener('install',()=>self.skipWaiting());