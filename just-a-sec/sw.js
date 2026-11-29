// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-078c22f63c14.js');self.addEventListener('install',()=>self.skipWaiting());