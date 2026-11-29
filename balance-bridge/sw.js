// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-652b8d7858f5.js');self.addEventListener('install',()=>self.skipWaiting());