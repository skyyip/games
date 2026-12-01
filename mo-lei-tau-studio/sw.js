// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-265630a82cef.js');self.addEventListener('install',()=>self.skipWaiting());