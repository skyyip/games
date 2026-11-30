// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-88def7019f1b.js');self.addEventListener('install',()=>self.skipWaiting());