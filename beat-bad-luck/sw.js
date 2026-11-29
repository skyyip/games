// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8a508dbe57d3.js');self.addEventListener('install',()=>self.skipWaiting());