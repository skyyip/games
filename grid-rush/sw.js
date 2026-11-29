// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-be6bfc3cf5b7.js');self.addEventListener('install',()=>self.skipWaiting());