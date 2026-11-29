// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-39e845238ecd.js');self.addEventListener('install',()=>self.skipWaiting());