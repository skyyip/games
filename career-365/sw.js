// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-33fb6bac8c8d.js');self.addEventListener('install',()=>self.skipWaiting());