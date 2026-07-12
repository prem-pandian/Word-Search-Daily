import React from 'react';
import { Link } from 'wouter';
import { ModeToggle } from '../components/mode-toggle';

const YEAR = new Date().getFullYear();

export default function Legal() {
  return (
    <div className="min-h-screen bg-background text-foreground px-6 py-12 font-mono">
      <div className="max-w-2xl mx-auto flex flex-col gap-10">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <Link href="/" className="text-[10px] tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">
              ← Back to game
            </Link>
            <h1 className="text-2xl font-bold mt-4">Legal &amp; Disclaimers</h1>
            <p className="text-xs text-muted-foreground mt-1">Wordsearch Daily — effective July 2025</p>
          </div>
          <ModeToggle />
        </div>

        <hr className="border-border" />

        {/* Copyright */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">Copyright</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            © {YEAR} Prem Pandian. All rights reserved. Wordsearch Daily, including its design, code, word lists, themes,
            scoring system, and all associated content, is the intellectual property of Prem Pandian and may not be
            reproduced, distributed, modified, or used in any form without prior written permission.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Designed and developed in Mountain View, California.
          </p>
        </section>

        {/* General Disclaimer */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">General Disclaimer</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Wordsearch Daily is provided for entertainment purposes only. While every effort is made to ensure the
            accuracy of word lists, themes, and puzzle content, errors may occur. Prem Pandian makes no warranty,
            express or implied, that the game will be error-free, uninterrupted, or meet any particular standard of
            correctness. Users should not rely on the content of this game for educational, professional, or any
            other purpose.
          </p>
        </section>

        {/* Accuracy Disclaimer */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">Accuracy of Content</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The words and themes presented in Wordsearch Daily are selected algorithmically from a curated list and
            are intended for recreational use. There is no guarantee that any word is spelled correctly, is current,
            or is appropriate for all audiences. Prem Pandian reserves the right to change, update, or remove words
            and themes at any time without notice.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            If you encounter a word that appears incorrect or offensive, please contact us. We take content quality
            seriously and will address reported issues promptly.
          </p>
        </section>

        {/* No Warranty */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">No Warranty</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This service is provided "as is" and "as available" without warranty of any kind, either express or
            implied, including but not limited to implied warranties of merchantability, fitness for a particular
            purpose, or non-infringement. Prem Pandian does not warrant that the site will be available at all times,
            that puzzles will rotate exactly at midnight, or that scores and streaks will be preserved across all
            devices and browsers.
          </p>
        </section>

        {/* Limitation of Liability */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">Limitation of Liability</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            To the fullest extent permitted by applicable law, Prem Pandian shall not be liable for any direct,
            indirect, incidental, special, consequential, or punitive damages arising from your use of or inability
            to use Wordsearch Daily, including but not limited to loss of data, loss of scores or streak counts,
            or any other loss or damage.
          </p>
        </section>

        {/* Local Storage & Privacy */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">Data &amp; Privacy</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Wordsearch Daily is a client-side application. Game state (found words, streak, hints used) is stored
            exclusively in your browser's <code className="text-foreground text-xs">localStorage</code> and is never
            transmitted to any server. No personal information is collected, stored, or shared. Clearing your browser
            data will permanently erase your game progress and streak.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This site does not use cookies, analytics trackers, or any third-party data collection services.
          </p>
        </section>

        {/* Intellectual Property */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">Third-Party Trademarks</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Any third-party names, brands, or trademarks that may appear in word lists or themes are the property
            of their respective owners and are referenced solely for descriptive or entertainment purposes. Their
            inclusion does not imply affiliation, endorsement, or sponsorship by or of Prem Pandian.
          </p>
        </section>

        {/* Changes */}
        <section className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-widest text-foreground font-bold">Changes to This Page</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Prem Pandian reserves the right to update or modify these disclaimers at any time without prior notice.
            Continued use of Wordsearch Daily following any change constitutes your acceptance of the revised terms.
          </p>
        </section>

        <hr className="border-border" />

        {/* Fine print footer */}
        <div className="text-[10px] text-muted-foreground leading-relaxed">
          <p>
            © {YEAR} Prem Pandian. Wordsearch Daily. Designed in Mountain View, California.
            All trademarks and registered trademarks are the property of their respective owners.
            This product is not affiliated with, endorsed by, or connected to any third party whose names
            may appear in puzzles. Use at your own risk. Prem Pandian's total liability to you for any
            claim arising out of or related to this product will not exceed one U.S. dollar ($1.00).
            Some jurisdictions do not allow limitations on implied warranties or liability for incidental
            or consequential damages, so some of the above limitations may not apply to you.
            For questions, contact: <span className="text-foreground">wordsearch@prempandian.com</span>.
          </p>
        </div>

        <div className="pb-8" />
      </div>
    </div>
  );
}
