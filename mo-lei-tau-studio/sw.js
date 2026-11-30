// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2bf3fa691d50.js');self.addEventListener('install',()=>self.skipWaiting());