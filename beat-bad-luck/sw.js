// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8e7967c74d6e.js');self.addEventListener('install',()=>self.skipWaiting());