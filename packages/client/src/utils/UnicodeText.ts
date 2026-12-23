import { containsNonASCII } from "@project/shared/src/utils/Helper";
import { BitmapText, Container, type ObservablePoint, Text, type TextStyleOptions } from "pixi.js";

export interface IUnicodeTextStyle {
   fontName?: string;
   fontSize?: number;
   tint?: number;
}

export class UnicodeText extends Container {
   private _text?: Text;
   private _bitmapText?: BitmapText;

   constructor(text: string, style: IUnicodeTextStyle = {}, fallbackStyle: TextStyleOptions = {}) {
      super();
      if (containsNonASCII(text)) {
         const textStyle: TextStyleOptions = { ...fallbackStyle };
         if (style.fontSize) {
            textStyle.fontSize = style.fontSize;
         }
         if (style.fontName) {
            textStyle.fontFamily = style.fontName;
         }
         if (style.tint) {
            textStyle.fill = style.tint;
         }
         this._text = new Text({ text, style: textStyle });
         this.addChild(this._text);
      } else {
         this._bitmapText = new BitmapText({
            text,
            style: { fontFamily: style.fontName, fontSize: style.fontSize },
            tint: style.tint ?? 0xffffff,
         });
         this.addChild(this._bitmapText);
      }
   }

   public get size(): number {
      if (this._text) {
         return this._text.style.fontSize as number;
      }
      if (this._bitmapText) {
         return this._bitmapText.style.fontSize;
      }
      throw new Error("UnicodeText: No Text or BitmapText!");
   }

   public set size(size: number) {
      if (this._text) {
         this._text.style.fontSize = size;
      }
      if (this._bitmapText) {
         this._bitmapText.style.fontSize = size;
      }
   }

   public get anchor(): ObservablePoint {
      if (this._text) {
         return this._text.anchor;
      }
      if (this._bitmapText) {
         return this._bitmapText.anchor;
      }
      throw new Error("UnicodeText: No Text or BitmapText!");
   }

   public get text(): string {
      if (this._text) {
         return this._text.text;
      }
      if (this._bitmapText) {
         return this._bitmapText.text;
      }
      throw new Error("UnicodeText: No Text or BitmapText!");
   }

   public set text(text: string) {
      if (this._text) {
         this._text.text = text;
      }
      if (this._bitmapText) {
         this._bitmapText.text = text;
      }
   }

   public override set tint(tint: number) {
      if (this._text) {
         this._text.style.fill = tint;
      }
      if (this._bitmapText) {
         this._bitmapText.tint = tint;
      }
   }

   public override get width(): number {
      if (this._text) {
         return this._text.width;
      }
      if (this._bitmapText) {
         return this._bitmapText.width;
      }
      throw new Error("UnicodeText: No Text or BitmapText!");
   }
}
