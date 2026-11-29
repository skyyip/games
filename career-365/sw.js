// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-67331a6c29f1.js');self.addEventListener('install',()=>self.skipWaiting());