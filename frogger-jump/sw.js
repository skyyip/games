// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-faf3268f17cd.js');self.addEventListener('install',()=>self.skipWaiting());