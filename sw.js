// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-27be000bce5f.js');self.addEventListener('install',()=>self.skipWaiting());