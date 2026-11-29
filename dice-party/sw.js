// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-385eb30e5cf6.js');self.addEventListener('install',()=>self.skipWaiting());