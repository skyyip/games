// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-78c58cfbf7fc.js');self.addEventListener('install',()=>self.skipWaiting());