// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-80e8fbb1995f.js');self.addEventListener('install',()=>self.skipWaiting());