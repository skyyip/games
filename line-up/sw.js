// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4eb13c0a18a6.js');self.addEventListener('install',()=>self.skipWaiting());