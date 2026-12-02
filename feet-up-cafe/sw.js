// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-12bf661cef6e.js');self.addEventListener('install',()=>self.skipWaiting());