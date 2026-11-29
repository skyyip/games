// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5cc03f56a8aa.js');self.addEventListener('install',()=>self.skipWaiting());