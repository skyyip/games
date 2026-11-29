// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-324fd71e903b.js');self.addEventListener('install',()=>self.skipWaiting());